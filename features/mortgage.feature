Feature: Mortgage calculator journey

  @reg
  Scenario Outline: User completes mortgage calculator with sample data
	Given I navigate to Lloyds homepage
	When I select the Mortgage calculator option
	And I choose First time buyer calculator
	And I select Buy a home value
	And I select Yes as a first-time buyer
	And I select I'm viewing properties in properties
	And I select Me and someone else value in mortgage type
	And I click Continue
	And I enter <propertyCost> as property value
	And I enter <deposit> as deposit amount
	And I enter <mortgageYears> years
	And Validate Loan to Value, How much you might need to borrow, Estimated monthly payments and Your deposit amount section
	And I click Get results
	Then I should see mortgage results displayed

	Examples:
	  | propertyCost | deposit | mortgageYears |
	  | 3000000      | 300000  | 20            |
